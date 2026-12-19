package com.atlasstay.client.dto;

import com.atlasstay.client.entity.Notification;
import com.atlasstay.client.entity.NotificationType;
import java.time.LocalDateTime;

public record NotificationDto(
        Long id,
        Long userId,
        String title,
        String message,
        NotificationType type,
        Long referenceId,
        boolean read,
        LocalDateTime createdAt
) {
    public static NotificationDto from(Notification n) {
        return new NotificationDto(n.getId(), n.getUserId(), n.getTitle(), n.getMessage(),
                n.getType(), n.getReferenceId(), n.isRead(), n.getCreatedAt());
    }
}
