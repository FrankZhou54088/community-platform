package com.portfolio.community.auth.service;

import com.portfolio.framework.common.response.Response;
import com.portfolio.community.auth.model.vo.verificationcode.SendVerificationCodeReqVO;

/**
 * @date: 2024/4/7 15:41
 * @version: v1.0.0
 * @description: TODO
 **/
public interface VerificationCodeService {

    /**
     * 发送短信验证码
     *
     * @param sendVerificationCodeReqVO
     * @return
     */
    Response<?> send(SendVerificationCodeReqVO sendVerificationCodeReqVO);
}
