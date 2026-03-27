package com.pos.controller;

import com.pos.model.Product;
import com.pos.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductRepository productRepository;

    @GetMapping
    public List<Product> list() {
        return productRepository.findAll();
    }

    @PostMapping
    public Product create(@RequestBody Product p) {
        return productRepository.save(p);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Product body) {
        var opt = productRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.status(404).body("Not found");
        Product p = opt.get();
        p.setName(body.getName());
        p.setPrice(body.getPrice());
        p.setQuantity(body.getQuantity());
        productRepository.save(p);
        return ResponseEntity.ok(p);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        if (!productRepository.existsById(id)) return ResponseEntity.status(404).body("Not found");
        productRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message","deleted"));
    }
}
