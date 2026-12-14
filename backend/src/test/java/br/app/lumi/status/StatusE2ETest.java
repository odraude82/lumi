package br.app.lumi.status;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import br.app.lumi.BancoDeTeste;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestClient;

/** Sobe o servidor numa porta real e faz uma requisição HTTP de verdade, com banco de verdade. */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@Import(BancoDeTeste.class)
class StatusE2ETest {

  @LocalServerPort int porta;

  @Test
  void getRetornaStatusDoServidorEDoBanco() {
    ResponseEntity<StatusResposta> resposta =
        RestClient.create("http://localhost:" + porta)
            .get()
            .uri("/api/v1/status")
            .retrieve()
            .toEntity(StatusResposta.class);

    assertThat(resposta.getStatusCode()).isEqualTo(HttpStatus.OK);
    assertThat(resposta.getHeaders().getContentType()).isEqualTo(MediaType.APPLICATION_JSON);

    StatusResposta corpo = resposta.getBody();
    assertThat(corpo).isNotNull();
    assertThat(corpo.atualizadoEm()).isCloseTo(OffsetDateTime.now(), within(10, ChronoUnit.SECONDS));

    StatusResposta.BancoDeDados banco = corpo.dependencias().bancoDeDados();
    assertThat(banco.versao()).startsWith("19.");
    assertThat(banco.conexoesMaximas()).isEqualTo(100);
    assertThat(banco.conexoesAbertas()).isBetween(1, banco.conexoesMaximas());
  }
}
