package com.portfolio.community.user.biz.rpc;

import com.portfolio.community.distributed.id.generator.api.DistributedIdGeneratorFeignApi;
import jakarta.annotation.Resource;
import org.springframework.stereotype.Component;

/**
 * @date: 2024/4/13 23:29
 * @version: v1.0.0
 * @description: 分布式 ID 生成服务
 **/
@Component
public class DistributedIdGeneratorRpcService {

    @Resource
    private DistributedIdGeneratorFeignApi distributedIdGeneratorFeignApi;

    /**
     * Leaf 号段模式：社区平台 ID 业务标识
     */
    private static final String BIZ_TAG_COMMUNITY_ID = "leaf-segment-community-id";

    /**
     * Leaf 号段模式：用户 ID 业务标识
     */
    private static final String BIZ_TAG_USER_ID = "leaf-segment-user-id";

    /**
     * 调用分布式 ID 生成服务生成社区平台 ID
     *
     * @return
     */
    public String getCommunityId() {
        return distributedIdGeneratorFeignApi.getSegmentId(BIZ_TAG_COMMUNITY_ID);
    }

    /**
     * 调用分布式 ID 生成服务用户 ID
     *
     * @return
     */
    public String getUserId() {
        return distributedIdGeneratorFeignApi.getSegmentId(BIZ_TAG_USER_ID);
    }
}
