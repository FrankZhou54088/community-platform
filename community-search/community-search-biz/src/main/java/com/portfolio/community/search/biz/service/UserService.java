package com.portfolio.community.search.biz.service;

import com.portfolio.framework.common.response.PageResponse;
import com.portfolio.framework.common.response.Response;
import com.portfolio.community.dto.RebuildUserDocumentReqDTO;
import com.portfolio.community.search.biz.model.vo.SearchUserReqVO;
import com.portfolio.community.search.biz.model.vo.SearchUserRspVO;

/**
 * @date: 2024/4/7 15:41
 * @version: v1.0.0
 * @description: 用户搜索业务
 **/
public interface UserService {

    /**
     * 搜索用户
     * @param searchUserReqVO
     * @return
     */
    PageResponse<SearchUserRspVO> searchUser(SearchUserReqVO searchUserReqVO);

    /**
     * 重建用户文档
     * @param rebuildUserDocumentReqDTO
     * @return
     */
    Response<Long> rebuildDocument(RebuildUserDocumentReqDTO rebuildUserDocumentReqDTO);
}
