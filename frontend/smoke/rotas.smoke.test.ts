import { describe, expect, inject, it } from 'vitest';
import { AREAS } from '../src/app/areas';

const baseUrl = inject('baseUrl');

describe('build publicada', () => {
  it('a página inicial responde 200 com o app', async () => {
    const resposta = await fetch(`${baseUrl}/`);
    expect(resposta.status).toBe(200);
    expect(await resposta.text()).toContain('<app-root');
  });

  it.each(AREAS.map((a) => a.slug))('a área /%s responde 200', async (slug) => {
    const resposta = await fetch(`${baseUrl}/${slug}`);
    expect(resposta.status).toBe(200);
    expect(await resposta.text()).toContain('<app-root');
  });

  it('um endereço que não existe responde 404', async () => {
    const resposta = await fetch(`${baseUrl}/pagina-que-nao-existe`);
    expect(resposta.status).toBe(404);
  });

  it('um arquivo que não existe responde 404', async () => {
    const resposta = await fetch(`${baseUrl}/nao-existe.js`);
    expect(resposta.status).toBe(404);
  });
});
