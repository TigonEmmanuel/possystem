package com.pos.service;

import com.pos.repository.SaleItemRepository;
import com.pos.repository.SaleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Map;

@Service
public class ReportService {

    @Autowired
    private SaleRepository saleRepository;
    @Autowired
    private SaleItemRepository saleItemRepository;

    public double totalSales() {
        return saleRepository.findAll()
                .stream()
                .mapToDouble(s -> s.getTotal())
                .sum();
    }
    
    public Map<String, Object> totalsForToday() {
        LocalDate today = LocalDate.now(ZoneId.systemDefault());
        LocalDateTime start = today.atStartOfDay();
        LocalDateTime end = start.plusDays(1);
        
        Integer qty = saleItemRepository.sumQuantityBetween(start, end);
        Double amount = saleItemRepository.sumAmountBetween(start, end);
        
        int totalItems = qty == null ? 0 : qty;
        double totalAmount = amount == null ? 0.0 : amount;
        
        return Map.of(
                "totalItems", totalItems,
                "totalAmount", totalAmount
        );
    }
}
