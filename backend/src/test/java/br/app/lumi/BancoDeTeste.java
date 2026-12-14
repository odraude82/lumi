package br.app.lumi;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.containers.PostgreSQLContainer;

/**
 * Sobe um PostgreSQL de verdade no Docker, com a mesma imagem do compose.yaml, para os testes
 * E2E. O Spring liga o datasource da aplicação a ele automaticamente.
 */
@TestConfiguration(proxyBeanMethods = false)
public class BancoDeTeste {

  @Bean
  @ServiceConnection
  PostgreSQLContainer<?> postgres() {
    return new PostgreSQLContainer<>("postgres:19-alpine");
  }
}
