package com.portfolio.community.distributed.id.generator.biz.core;

import com.portfolio.community.distributed.id.generator.biz.core.common.Result;

public interface IDGen {
    Result get(String key);
    boolean init();
}
