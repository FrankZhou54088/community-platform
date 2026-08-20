package com.portfolio.community.auth;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableFeignClients(basePackages = "com.portfolio.community")
public class CommunityAuthApplication {

    public static void main(String[] args) {
        SpringApplication.run(CommunityAuthApplication.class, args);
    }

}
