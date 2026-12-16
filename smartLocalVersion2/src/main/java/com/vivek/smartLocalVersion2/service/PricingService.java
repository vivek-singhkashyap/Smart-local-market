package com.vivek.smartLocalVersion2.service;

import com.vivek.smartLocalVersion2.model.Product;
import com.vivek.smartLocalVersion2.model.UnitType;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class PricingService {

    /**
     * Core Differentiator: Computes custom fractional pricing dynamically.
     * Normalized Base:
     * KG -> Grams (factor: 1000)
     * LITRE -> ML (factor: 1000)
     */
    public BigDecimal calculatePrice(Product product, BigDecimal reqQty, UnitType reqUnit) {
        if (!isUnitCompatible(product.getBaseUnit(), reqUnit)) {
            throw new IllegalArgumentException("Incompatible unit type: " + reqUnit + " for base unit " + product.getBaseUnit());
        }

        BigDecimal requestedInBase = reqQty.multiply(reqUnit.getConversionFactorToBase());
        BigDecimal productBaseInBase = product.getBaseQuantity().multiply(product.getBaseUnit().getConversionFactorToBase());

        BigDecimal minOrderInBase = product.getMinOrderQuantity().multiply(product.getBaseUnit().getConversionFactorToBase());
        if (requestedInBase.compareTo(minOrderInBase) < 0) {
            throw new IllegalArgumentException("Requested quantity is less than the minimum order quantity of "
                    + product.getMinOrderQuantity() + " " + product.getBaseUnit());
        }

        if (!product.isSupportsCustomQuantity() && requestedInBase.remainder(productBaseInBase).compareTo(BigDecimal.ZERO) != 0) {
            throw new IllegalArgumentException("This product does not support custom quantities. Order in exact multiples of "
                    + product.getBaseQuantity() + " " + product.getBaseUnit());
        }

        // Pro-rata linear pricing: (requested / base) * basePrice
        BigDecimal ratio = requestedInBase.divide(productBaseInBase, 6, RoundingMode.HALF_UP);
        return ratio.multiply(product.getBasePrice()).setScale(2, RoundingMode.HALF_UP);
    }

    private boolean isUnitCompatible(UnitType base, UnitType target) {
        if (base == target) return true;
        if ((base == UnitType.KG || base == UnitType.GRAM) && (target == UnitType.KG || target == UnitType.GRAM)) return true;
        if ((base == UnitType.LITRE || base == UnitType.ML) && (target == UnitType.LITRE || target == UnitType.ML)) return true;
        return false;
    }
}