package com.pos.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
public class Sale {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime date = LocalDateTime.now();

    @ManyToOne
    private User cashier;

    private double total;

    @OneToMany(mappedBy = "sale", cascade = CascadeType.ALL)
    private List<SaleItem> items;

    public Sale() {}

    public Long getId() { return id; }
    public LocalDateTime getDate() { return date; }
    public User getCashier() { return cashier; }
    public double getTotal() { return total; }

    public void setCashier(User cashier) { this.cashier = cashier; }
    public void setTotal(double total) { this.total = total; }
}
