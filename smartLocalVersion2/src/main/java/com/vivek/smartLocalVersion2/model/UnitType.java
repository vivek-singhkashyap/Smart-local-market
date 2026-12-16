package com.vivek.smartLocalVersion2.model;

import java.math.BigDecimal;

public enum UnitType {
    KG(new BigDecimal("1000")),     // Base is grams
    GRAM(new BigDecimal("1")),
    LITRE(new BigDecimal("1000")),  // Base is ml
    ML(new BigDecimal("1")),
    PIECE(new BigDecimal("1"));

    private final BigDecimal conversionFactorToBase;

    UnitType(BigDecimal conversionFactorToBase) {
        this.conversionFactorToBase = conversionFactorToBase;
    }

    public BigDecimal getConversionFactorToBase() {
        return conversionFactorToBase;
    }
}