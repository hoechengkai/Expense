package com.expense.dto;

import java.util.List;

import com.expense.model.TimeRange;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class NetChartResponse {
    private TimeRange range;
    private List<NetPointDTO> data;
}
