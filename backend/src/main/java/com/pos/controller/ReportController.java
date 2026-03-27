package com.pos.controller;

import com.pos.service.ReportService;
import com.pos.repository.SaleRepository;
import com.pos.model.Sale;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.stream.Collectors;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    @Autowired
    private ReportService reportService;
    @Autowired
    private SaleRepository saleRepository;

    @GetMapping("/summary")
    public ResponseEntity<?> summary() {
        double total = reportService.totalSales();
        return ResponseEntity.ok(Map.of("totalSales", total));
    }

    @GetMapping("/totals/today")
    public ResponseEntity<?> totalsToday() {
        Map<String, Object> totals = reportService.totalsForToday();
        return ResponseEntity.ok(totals);
    }

    @GetMapping("/sales")
    public ResponseEntity<?> sales() {
        List<Sale> sales = saleRepository.findAll();
        var out = sales.stream().map(s -> Map.of(
                "id", s.getId(),
                "date", s.getDate() == null ? null : s.getDate().toString(),
                "cashier", s.getCashier() == null ? null : s.getCashier().getUsername(),
                "total", s.getTotal()
        )).collect(Collectors.toList());

        return ResponseEntity.ok(out);
    }
}
