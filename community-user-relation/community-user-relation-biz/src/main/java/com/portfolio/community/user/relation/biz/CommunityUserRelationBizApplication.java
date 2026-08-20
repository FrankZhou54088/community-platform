package com.portfolio.community.user.relation.biz;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@MapperScan("com.portfolio.community.user.relation.biz.domain.mapper")
@EnableFeignClients(basePackages = "com.portfolio.community")
public class CommunityUserRelationBizApplication {

    public static void main(String[] args) {
        SpringApplication.run(CommunityUserRelationBizApplication.class, args);
    }

}
