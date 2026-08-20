package com.portfolio.community.count.biz.service;

import com.portfolio.framework.common.response.Response;
import com.portfolio.community.count.dto.FindUserCountsByIdReqDTO;
import com.portfolio.community.count.dto.FindUserCountsByIdRspDTO;

/**
 * @date: 2024/4/7 15:41
 * @version: v1.0.0
 * @description: 用户计数业务
 **/
public interface UserCountService {

    /**
     * 查询用户相关计数
     * @param findUserCountsByIdReqDTO
     * @return
     */
    Response<FindUserCountsByIdRspDTO> findUserCountData(FindUserCountsByIdReqDTO findUserCountsByIdReqDTO);
}
