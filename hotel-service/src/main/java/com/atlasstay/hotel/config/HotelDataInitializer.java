package com.atlasstay.hotel.config;

import com.atlasstay.hotel.entity.Hotel;
import com.atlasstay.hotel.entity.Offer;
import com.atlasstay.hotel.entity.OfferStatus;
import com.atlasstay.hotel.repository.HotelRepository;
import com.atlasstay.hotel.repository.OfferRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
@Profile("!test")
public class HotelDataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(HotelDataInitializer.class);

    private final HotelRepository hotelRepository;
    private final OfferRepository offerRepository;

    public HotelDataInitializer(HotelRepository hotelRepository, OfferRepository offerRepository) {
        this.hotelRepository = hotelRepository;
        this.offerRepository = offerRepository;
    }

    @Override
    public void run(String... args) {
        if (hotelRepository.count() > 0) {
            return;
        }
        // ownerId = 2 corresponds to hotelier@atlasstay.ma seeded in client-service
        Long ownerId = 2L;

        Hotel marrakech = hotelRepository.save(new Hotel(
                "Atlas Royal Marrakech",
                "Marrakech",
                "Marrakech-Safi",
                "Avenue Mohammed VI, Hivernage, Marrakech",
                "Palace contemporain inspiré des riads de l'Atlas, offrant un spa oriental, deux piscines chauffées et vue sur la Koutoubia.",
                5,
                new BigDecimal("1850.00"),
                45,
                32,
                "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
                "Piscine, Spa Hammam, Wi-Fi, Restaurant gastronomique, Parking",
                ownerId
        ));

        Hotel agadir = hotelRepository.save(new Hotel(
                "Atlas Bay Resort Agadir",
                "Agadir",
                "Souss-Massa",
                "Boulevard du 20 Août, Front de Mer, Agadir",
                "Complexe balnéaire lumineux directement sur la baie d'Agadir avec accès privé à la plage et club nautique.",
                4,
                new BigDecimal("1200.00"),
                60,
                44,
                "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                "Plage privée, Piscine lagon, Petit-déjeuner, Wi-Fi, Salle de sport",
                ownerId
        ));

        Hotel fes = hotelRepository.save(new Hotel(
                "Riad Atlas Fès Médina",
                "Fès",
                "Fès-Meknès",
                "Derb El Mernissi, Bab Bou Jeloud, Fès",
                "Demeure historique restaurée avec zelliges artisanaux, fontaine en marbre et terrasse panoramique sur la médina.",
                5,
                new BigDecimal("1400.00"),
                18,
                12,
                "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
                "Terrasse panoramique, Hammam, Restaurant marocain, Navette aéroport, Wi-Fi",
                ownerId
        ));

        Hotel casablanca = hotelRepository.save(new Hotel(
                "Atlas Corniche Casablanca",
                "Casablanca",
                "Casablanca-Settat",
                "Boulevard de la Corniche, Aïn Diab, Casablanca",
                "Hôtel affaires et loisirs face à l'Atlantique, à 10 minutes de la mosquée Hassan II et du quartier financier.",
                4,
                new BigDecimal("1100.00"),
                80,
                55,
                "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80",
                "Vue mer, Salles de réunion, Spa, Wi-Fi fibre, Parking sécurisé",
                ownerId
        ));

        Hotel tanger = hotelRepository.save(new Hotel(
                "Atlas Cap Spartel Tanger",
                "Tanger",
                "Tanger-Tétouan-Al Hoceïma",
                "Route du Cap Spartel, Tanger",
                "Boutique-hôtel élégant surplombant le détroit de Gibraltar avec jardins andalous et piscine à débordement.",
                5,
                new BigDecimal("1600.00"),
                30,
                21,
                "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
                "Piscine à débordement, Vue détroit, Spa, Bar rooftop, Wi-Fi",
                ownerId
        ));

        Hotel chefchaouen = hotelRepository.save(new Hotel(
                "Maison Bleue Chefchaouen",
                "Chefchaouen",
                "Tanger-Tétouan-Al Hoceïma",
                "Quartier Ras El Maa, Chefchaouen",
                "Refuge paisible au cœur de la perle bleue, entouré des montagnes du Rif avec cuisine locale bio.",
                3,
                new BigDecimal("720.00"),
                22,
                16,
                "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
                "Vue Rif, Petit-déjeuner bio, Wi-Fi, Excursions guidées",
                ownerId
        ));

        LocalDate today = LocalDate.now();
        offerRepository.save(new Offer(
                marrakech,
                "Escapade Royale Marrakech -25%",
                "Deux nuits en suite junior avec petit-déjeuner et séance hammam offerte.",
                new BigDecimal("1850.00"),
                new BigDecimal("1390.00"),
                today.minusDays(5),
                today.plusDays(25),
                OfferStatus.ACTIVE,
                148L,
                19L
        ));
        offerRepository.save(new Offer(
                agadir,
                "Semaine Soleil & Océan Agadir",
                "Séjour demi-pension face à la mer avec accès illimité au spa et activités nautiques.",
                new BigDecimal("1200.00"),
                new BigDecimal("890.00"),
                today.minusDays(3),
                today.plusDays(30),
                OfferStatus.ACTIVE,
                96L,
                14L
        ));
        offerRepository.save(new Offer(
                fes,
                "Week-end Impérial Fès",
                "Immersion culturelle dans la médina avec dîner marocain dégustation inclus.",
                new BigDecimal("1400.00"),
                new BigDecimal("1050.00"),
                today.minusDays(2),
                today.plusDays(18),
                OfferStatus.ACTIVE,
                72L,
                9L
        ));
        offerRepository.save(new Offer(
                tanger,
                "Évasion Détroit de Gibraltar",
                "Surclassement vue mer selon disponibilité et départ tardif offert jusqu'à 16h.",
                new BigDecimal("1600.00"),
                new BigDecimal("1220.00"),
                today.minusDays(1),
                today.plusDays(20),
                OfferStatus.ACTIVE,
                64L,
                7L
        ));
        offerRepository.save(new Offer(
                chefchaouen,
                "Pause Nature & Sérénité Rif",
                "Randonnée guidée vers Akchour incluse pour tout séjour de 2 nuits minimum.",
                new BigDecimal("720.00"),
                new BigDecimal("540.00"),
                today.minusDays(4),
                today.plusDays(15),
                OfferStatus.ACTIVE,
                51L,
                8L
        ));
        // Past expiration date, intentionally ACTIVE so Spring Batch expireOffersJob visibly expires it!
        offerRepository.save(new Offer(
                casablanca,
                "Promo Flash Corniche (À expirer par Batch)",
                "Offre d'affaires expirée volontairement laissée ACTIVE pour démontrer le traitement Spring Batch.",
                new BigDecimal("1100.00"),
                new BigDecimal("790.00"),
                today.minusDays(30),
                today.minusDays(2),
                OfferStatus.ACTIVE,
                40L,
                5L
        ));

        log.info("Seeded 6 Moroccan hotels and 6 offers (including 1 expired offer ready for Spring Batch)");
    }
}
