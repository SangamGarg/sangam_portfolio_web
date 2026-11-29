package sangamportfolioweb.sangamportfolioweb;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@Slf4j
public class SangamportfoliowebApplication {

    public static void main(String[] args) {
        SpringApplication.run(SangamportfoliowebApplication.class, args);
        log.info("Portfolio Server Running....");
    }
}
