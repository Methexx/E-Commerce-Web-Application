package com.methum.shopco.repository;

import com.methum.shopco.entity.Cart;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartRepository extends JpaRepository<Cart, String> {

    Optional<Cart> findFirstByUserIdOrderByUpdatedAtDesc(Long userId);
}
