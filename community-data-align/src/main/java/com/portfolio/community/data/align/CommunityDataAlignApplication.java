package com.portfolio.community.data.align;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@MapperScan("com.portfolio.community.data.align.domain.mapper")
@EnableFeignClients(basePackages = "com.portfolio.community")
public class CommunityDataAlignApplication {

    public static void main(String[] args) {
        SpringApplication.run(CommunityDataAlignApplication.class, args);
    }

}
