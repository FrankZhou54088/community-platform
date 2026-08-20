package com.portfolio.community.search.biz.service;

import org.springframework.http.ResponseEntity;

/**
 * @date: 2024/4/7 15:41
 * @version: v1.0.0
 * @description: 拓展词典
 **/
public interface ExtDictService {

    /**
     * 获取热更新词典
     * @return
     */
    ResponseEntity<String> getHotUpdateExtDict();

}
