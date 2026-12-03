package com.methum.shopco;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;

/** Runs the whole application against an in-memory H2 database, so tests never need Docker or the .env file. */
@SpringBootTest(
        properties = {
            "spring.config.import=optional:file:./no-such-env-file",
            "spring.datasource.url=jdbc:h2:mem:shopco-test;MODE=MySQL;DB_CLOSE_DELAY=-1",
            "spring.datasource.username=sa",
            "spring.datasource.password=",
            "spring.jpa.hibernate.ddl-auto=create-drop",
            "app.auth.jwt-secret=dGVzdC1zZWNyZXQtdGVzdC1zZWNyZXQtdGVzdC1zZWNyZXQtdGVzdC1zZWNyZXQ=",
            "app.auth.google-client-id=test-client-id",
            "app.auth.max-failed-logins=3"
        })
@AutoConfigureMockMvc
public abstract class AbstractIntegrationTest {}
