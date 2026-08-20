package com.portfolio.community.kv.biz.service;


import com.portfolio.framework.common.response.Response;
import com.portfolio.community.kv.dto.req.AddNoteContentReqDTO;
import com.portfolio.community.kv.dto.req.DeleteNoteContentReqDTO;
import com.portfolio.community.kv.dto.req.FindNoteContentReqDTO;
import com.portfolio.community.kv.dto.rsp.FindNoteContentRspDTO;

/**
 * @date: 2024/4/7 15:41
 * @version: v1.0.0
 * @description: 笔记内容存储业务
 **/
public interface NoteContentService {

    /**
     * 添加笔记内容
     *
     * @param addNoteContentReqDTO
     * @return
     */
    Response<?> addNoteContent(AddNoteContentReqDTO addNoteContentReqDTO);

    /**
     * 查询笔记内容
     *
     * @param findNoteContentReqDTO
     * @return
     */
    Response<FindNoteContentRspDTO> findNoteContent(FindNoteContentReqDTO findNoteContentReqDTO);


    /**
     * 删除笔记内容
     *
     * @param deleteNoteContentReqDTO
     * @return
     */
    Response<?> deleteNoteContent(DeleteNoteContentReqDTO deleteNoteContentReqDTO);

}
