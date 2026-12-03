package com.methum.shopco.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Reference list of the colours shown in the shop filter, in display order. */
@Entity
@Table(name = "filter_colors")
@Getter
@Setter
@NoArgsConstructor
public class ColorOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String name;

    @Column(nullable = false, length = 7)
    private String hex;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;
}
