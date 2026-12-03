package com.methum.shopco.repository;

import com.methum.shopco.entity.Product;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    List<Product> findByHomeSectionOrderByHomePosition(String homeSection);

    List<Product> findByCuratedTrueOrderById();

    @Query("select min(p.price) from Product p")
    BigDecimal findMinPrice();

    @Query("select max(p.price) from Product p")
    BigDecimal findMaxPrice();
}
