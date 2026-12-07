import type { TestProject } from 'vitest/node';
import { iniciarServidor } from './servidor';

declare module 'vitest' {
  export interface ProvidedContext {
    baseUrl: string;
  }
}

// Sobe o servidor uma vez antes dos testes e o desliga no fim (mesmo se algum teste falhar).
export default async function setup(project: TestProject) {
  const { url, fechar } = await iniciarServidor();
  project.provide('baseUrl', url);
  return fechar;
}
