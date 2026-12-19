import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** The key is read when the config module loads, so each case loads it afresh. */
async function load(env: { key: string; production: boolean }) {
  vi.resetModules();
  vi.stubEnv('VITE_WEB3FORMS_ACCESS_KEY', env.key);
  vi.stubEnv('PROD', env.production);
  return (await import('./web3forms')).submitToWeb3Forms;
}

const respond = (body: unknown, ok = true) =>
  vi.fn().mockResolvedValue({ ok, json: () => Promise.resolve(body) });

describe('submitToWeb3Forms', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', respond({ success: true }));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('never reports success from a production build that has no key', async () => {
    const submit = await load({ key: '', production: true });

    expect(await submit({ email: 'a@example.com' })).toMatchObject({ status: 'error' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('simulates a submission in development, and says that it did', async () => {
    const submit = await load({ key: '', production: false });

    expect(await submit({ email: 'a@example.com' })).toEqual({ status: 'ok', simulated: true });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('posts the fields with the key when one is configured', async () => {
    const submit = await load({ key: 'public-key', production: true });

    expect(await submit({ email: 'a@example.com' })).toEqual({ status: 'ok', simulated: false });
    const [, init] = vi.mocked(fetch).mock.calls[0]!;
    expect(JSON.parse(String(init?.body))).toEqual({
      access_key: 'public-key',
      email: 'a@example.com',
    });
  });

  it('reports a rejected submission as an error', async () => {
    vi.stubGlobal('fetch', respond({ success: false, message: 'Invalid key' }, false));
    const submit = await load({ key: 'public-key', production: true });

    expect(await submit({ email: 'a@example.com' })).toEqual({
      status: 'error',
      message: 'Invalid key',
    });
  });

  it('reports a network failure as an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    const submit = await load({ key: 'public-key', production: true });

    expect(await submit({ email: 'a@example.com' })).toMatchObject({ status: 'error' });
  });
});
