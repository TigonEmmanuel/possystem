package com.pos.repository;

import com.pos.model.SaleItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;

public interface SaleItemRepository extends JpaRepository<SaleItem, Long> {

	@Query("SELECT SUM(si.quantity) FROM SaleItem si WHERE si.sale.date >= :start AND si.sale.date < :end")
	Integer sumQuantityBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

	@Query("SELECT SUM(si.price * si.quantity) FROM SaleItem si WHERE si.sale.date >= :start AND si.sale.date < :end")
	Double sumAmountBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
}
