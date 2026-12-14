package br.app.lumi.status;

import br.app.lumi.status.StatusResposta.BancoDeDados;
import br.app.lumi.status.StatusResposta.Dependencias;
import java.time.Clock;
import java.time.OffsetDateTime;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/status")
public class StatusController {

  private final JdbcClient jdbc;
  private final Clock relogio = Clock.systemUTC();

  public StatusController(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  @GetMapping
  public StatusResposta status() {
    String versao = jdbc.sql("SHOW server_version").query(String.class).single();
    int conexoesMaximas =
        Integer.parseInt(jdbc.sql("SHOW max_connections").query(String.class).single());
    int conexoesAbertas =
        jdbc.sql(
                "SELECT count(*)::int FROM pg_stat_activity WHERE datname = current_database()")
            .query(Integer.class)
            .single();

    return new StatusResposta(
        OffsetDateTime.now(relogio),
        new Dependencias(new BancoDeDados(versao, conexoesMaximas, conexoesAbertas)));
  }
}
