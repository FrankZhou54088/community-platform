package com.portfolio.community.search.biz;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@MapperScan("com.portfolio.community.search.biz.domain.mapper")
public class CommunitySearchBizApplication {

    public static void main(String[] args) {
        SpringApplication.run(CommunitySearchBizApplication.class, args);
    }

}
