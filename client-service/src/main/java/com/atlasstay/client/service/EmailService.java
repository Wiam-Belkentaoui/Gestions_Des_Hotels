package com.atlasstay.client.service;

import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final boolean mailEnabled;
    private final String fromAddress;

    public EmailService(
            @Autowired(required = false) JavaMailSender mailSender,
            @Value("${app.mail.enabled:false}") boolean mailEnabled,
            @Value("${app.mail.from:no-reply@maisonatlas.ma}") String fromAddress) {
        this.mailSender = mailSender;
        this.mailEnabled = mailEnabled;
        this.fromAddress = fromAddress;
    }

    public boolean isMailEnabled() {
        return mailEnabled && mailSender != null;
    }

    @Async
    public void sendVerificationEmail(String to, String firstName, String code) {
        String subject = "Maison Atlas — Confirmez votre adresse email";
        String body = """
                <p>Bonjour <strong>%s</strong>,</p>
                <p>Merci pour votre inscription sur <strong>Maison Atlas</strong>. Voici votre code de confirmation (valable 15 minutes) :</p>
                <div style="margin:24px 0;padding:18px;background:#F8F7F2;border:2px solid #D4AF37;border-radius:10px;text-align:center;">
                  <span style="font-size:32px;letter-spacing:8px;font-weight:bold;color:#0B1F44;">%s</span>
                </div>
                <p style="font-size:13px;color:#6B7280;">Si vous n'êtes pas à l'origine de cette inscription, ignorez simplement cet email.</p>
                """.formatted(escape(firstName), escape(code));
        sendHtmlEmail(to, subject, wrapTemplate("Confirmation de votre compte", body), "[VERIFICATION CODE=" + code + "]");
    }

    @Async
    public void sendPasswordResetEmail(String to, String firstName, String code) {
        String subject = "Maison Atlas — Réinitialisation de votre mot de passe";
        String body = """
                <p>Bonjour <strong>%s</strong>,</p>
                <p>Vous avez demandé la réinitialisation de votre mot de passe. Saisissez le code ci-dessous (valable 15 minutes) :</p>
                <div style="margin:24px 0;padding:18px;background:#F8F7F2;border:2px solid #D4AF37;border-radius:10px;text-align:center;">
                  <span style="font-size:32px;letter-spacing:8px;font-weight:bold;color:#0B1F44;">%s</span>
                </div>
                <p style="font-size:13px;color:#6B7280;">Si vous n'avez pas fait cette demande, votre mot de passe reste inchangé.</p>
                """.formatted(escape(firstName), escape(code));
        sendHtmlEmail(to, subject, wrapTemplate("Réinitialisation du mot de passe", body), "[RESET CODE=" + code + "]");
    }

    @Async
    public void sendNotificationEmail(String to, String firstName, String title, String message) {
        String subject = "Maison Atlas — " + title;
        String body = """
                <p>Bonjour <strong>%s</strong>,</p>
                <div style="margin:18px 0;padding:16px;background:#F8F7F2;border-left:4px solid #D4AF37;border-radius:6px;">
                  <p style="margin:0 0 6px 0;font-weight:bold;color:#0B1F44;">%s</p>
                  <p style="margin:0;color:#1B2432;">%s</p>
                </div>
                <p style="font-size:13px;color:#6B7280;">Connectez-vous à votre espace Maison Atlas pour consulter tous les détails.</p>
                """.formatted(escape(firstName), escape(title), escape(message));
        sendHtmlEmail(to, subject, wrapTemplate(title, body), "[NOTIFICATION] " + title + " - " + message);
    }

    private void sendHtmlEmail(String to, String subject, String html, String devSummary) {
        if (!isMailEnabled()) {
            log.info("[MAIL-DEV] SMTP désactivé (MAIL_ENABLED=false) | To: {} | Subject: {} | {}", to, subject, devSummary);
            return;
        }
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            helper.setFrom(fromAddress);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);
            mailSender.send(mimeMessage);
            log.info("[MAIL-SMTP] Email envoyé à {} | Subject: {}", to, subject);
        } catch (Exception ex) {
            log.error("[MAIL-SMTP] Échec d'envoi à {} ({}) : {} | Fallback log: {}", to, subject, ex.getMessage(), devSummary);
        }
    }

    private String wrapTemplate(String heading, String innerHtml) {
        return """
                <div style="font-family:Arial,sans-serif;background:#F8F7F2;padding:24px;">
                  <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E0D4;border-radius:12px;overflow:hidden;">
                    <div style="background:#0B1F44;padding:24px;text-align:center;">
                      <h1 style="margin:0;color:#D4AF37;font-size:20px;letter-spacing:4px;">MAISON ATLAS</h1>
                      <p style="margin:4px 0 0 0;color:#EBD794;font-size:10px;letter-spacing:3px;text-transform:uppercase;">Hotels &amp; Resorts · Maroc</p>
                    </div>
                    <div style="padding:28px;color:#0B1F44;font-size:14px;line-height:1.6;">
                      <h2 style="margin-top:0;font-size:18px;color:#0B1F44;">%s</h2>
                      %s
                    </div>
                    <div style="background:#0B1F44;padding:12px;text-align:center;color:#94A3B8;font-size:11px;">
                      © Maison Atlas — Plateforme Microservices de Gestion Hôtelière
                    </div>
                  </div>
                </div>
                """.formatted(escape(heading), innerHtml);
    }

    private String escape(String text) {
        if (text == null) return "";
        return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
