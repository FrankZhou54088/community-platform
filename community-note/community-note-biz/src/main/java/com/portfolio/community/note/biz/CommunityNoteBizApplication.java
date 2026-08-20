package com.portfolio.community.note.biz;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@MapperScan("com.portfolio.community.note.biz.domain.mapper")
@EnableFeignClients(basePackages = "com.portfolio.community")
public class CommunityNoteBizApplication {

    public static void main(String[] args) {
        SpringApplication.run(CommunityNoteBizApplication.class, args);
    }

}
