package com.portfolio.community.user.biz;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@MapperScan("com.portfolio.community.user.biz.domain.mapper")
@EnableFeignClients(basePackages = "com.portfolio.community")
@ComponentScan({"com.portfolio.community.user.biz", "com.portfolio.community.count"}) //  多模块扫描
public class CommunityUserBizApplication {

    public static void main(String[] args) {
        SpringApplication.run(CommunityUserBizApplication.class, args);
    }

}
