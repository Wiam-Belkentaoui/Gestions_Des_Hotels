package com.atlasstay.client.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.rabbit.config.SimpleRabbitListenerContainerFactory;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE = "hotel.events.exchange";
    public static final String OFFER_PUBLISHED_QUEUE = "client.offer.published.queue";
    public static final String RESERVATION_EVENTS_QUEUE = "client.reservation.events.queue";

    @Bean
    public TopicExchange hotelEventsExchange() {
        return new TopicExchange(EXCHANGE, true, false);
    }

    @Bean
    public Queue offerPublishedQueue() {
        return new Queue(OFFER_PUBLISHED_QUEUE, true);
    }

    @Bean
    public Queue reservationEventsQueue() {
        return new Queue(RESERVATION_EVENTS_QUEUE, true);
    }

    @Bean
    public Binding offerPublishedBinding(Queue offerPublishedQueue, TopicExchange hotelEventsExchange) {
        return BindingBuilder.bind(offerPublishedQueue).to(hotelEventsExchange).with("offer.published");
    }

    @Bean
    public Binding reservationEventsBinding(Queue reservationEventsQueue, TopicExchange hotelEventsExchange) {
        return BindingBuilder.bind(reservationEventsQueue).to(hotelEventsExchange).with("reservation.*");
    }

    @Bean
    public MessageConverter jacksonMessageConverter() {
        ObjectMapper mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        return new Jackson2JsonMessageConverter(mapper);
    }

    @Bean
    public SimpleRabbitListenerContainerFactory rabbitListenerContainerFactory(
            ConnectionFactory connectionFactory,
            MessageConverter jacksonMessageConverter) {
        SimpleRabbitListenerContainerFactory factory = new SimpleRabbitListenerContainerFactory();
        factory.setConnectionFactory(connectionFactory);
        factory.setMessageConverter(jacksonMessageConverter);
        return factory;
    }

    @Bean
    public RestClient.Builder restClientBuilder() {
        return RestClient.builder();
    }
}
