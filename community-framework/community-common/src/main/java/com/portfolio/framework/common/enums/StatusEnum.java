package com.portfolio.framework.common.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * @date: 2023-08-15 10:33
 * @description: 状态
 **/
@Getter
@AllArgsConstructor
public enum StatusEnum {
    // 启用
    ENABLE(0),
    // 禁用
    DISABLED(1);

    private final Integer value;
}
