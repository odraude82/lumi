package br.app.lumi.status;

import java.time.OffsetDateTime;

public record StatusResposta(OffsetDateTime atualizadoEm, Dependencias dependencias) {

  public record Dependencias(BancoDeDados bancoDeDados) {}

  public record BancoDeDados(String versao, int conexoesMaximas, int conexoesAbertas) {}
}
