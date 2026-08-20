package com.portfolio.community.comment.biz;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.retry.annotation.EnableRetry;

@SpringBootApplication
@MapperScan("com.portfolio.community.comment.biz.domain.mapper")
@EnableRetry // 启用 Spring Retry
@EnableFeignClients(basePackages = "com.portfolio.community")
public class CommunityCommentBizApplication {

    public static void main(String[] args) {
        SpringApplication.run(CommunityCommentBizApplication.class, args);
    }

}
