package com.pos.service;

import com.pos.model.*;
import com.pos.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SaleService {

    @Autowired private SaleRepository saleRepository;
    @Autowired private SaleItemRepository saleItemRepository;
    @Autowired private ProductRepository productRepository;
    @Autowired private UserRepository userRepository;

    public Sale createSale(Long cashierId, List<SaleItem> items) {

        User cashier = userRepository.findById(cashierId).orElseThrow();

        Sale sale = new Sale();
        sale.setCashier(cashier);
        sale = saleRepository.save(sale);

        double total = 0;

        for (SaleItem item : items) {
            Product product = productRepository.findById(item.getProduct().getId()).orElseThrow();

            if (product.getQuantity() < item.getQuantity()) {
                throw new RuntimeException("Insufficient stock");
            }

            product.setQuantity(product.getQuantity() - item.getQuantity());
            productRepository.save(product);

            item.setSale(sale);
            item.setPrice(product.getPrice());
            total += product.getPrice() * item.getQuantity();

            saleItemRepository.save(item);
        }

        sale.setTotal(total);
        return saleRepository.save(sale);
    }
}
