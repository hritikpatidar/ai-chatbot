import transporter from "../config/mail.js";
import env from "../config/env.js";
import {
    findExpiredSubscriptions,
    markSubscriptionExpired,
} from "../repositories/subscription.repository.js";
import { subscriptionExpiredEmailTemplate } from "../helpers/emailTemplate.js";
import { updateClientById } from "../repositories/client.repository.js";
import {
    createAndSendNotification,
    notifyAdminOfClientEvent,
} from "./notification.service.js";
import SubscriptionUsage from "../models/SubscriptionUsage.js";

export const processExpiredSubscriptions = async () => {
    const expiredSubscriptions = await findExpiredSubscriptions();
    for (const subscription of expiredSubscriptions) {
        try {
            const client = subscription.clientId;
            const userId = subscription.userId;

            if (!client?._id) {
                console.error(`Client not found for subscription ${subscription._id}`);
                continue;
            }

            const expiredDate =
                subscription.expiresAt
                    ? subscription.expiresAt.toLocaleDateString(
                        "en-GB",
                        {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                        }
                    )
                    : "N/A";


            const clientId = client._id;
            await updateClientById(clientId, {
                active_plan: null,
                current_plan_id: null,
                stripe_customer: null,
                status: "inactive"
            });
            await SubscriptionUsage.deleteOne({
                subscriptionId: subscription._id,
                clientId
            });

            const clientNotification = await createAndSendNotification({
                type: "subscription",
                clientId: clientId,
                title: "Subscription Expired",
                message: `Your current subscription (${subscription.planId?.name}) plan has expired. Please purchase a new plan to continue using our services.`,
                webRoute: "/client/subscription",
                screen: "",
                image: "https://api.naqshapp.com/naqshsvg.jpg",
                metadata: {
                    subscriptionId: null,
                    expiryDate: null,
                },
            });
            if (!clientNotification.success || clientNotification.count < 1) {
                throw new Error("Client subscription expiry notification failed");
            }

            await markSubscriptionExpired(subscription._id);

            if (userId?.email) {
                try {
                    const emailTemplate = subscriptionExpiredEmailTemplate({
                        fullName: userId.fullName,
                        businessName: client.businessName,
                        planName: subscription.planId?.name,
                        expiredDate,
                    });

                    await transporter.sendMail({
                        from: `"SI Assistant" <${env.MAIL_USER}>`,
                        to: userId.email,
                        subject: emailTemplate.subject,
                        html: emailTemplate.html,
                    });
                } catch (emailError) {
                    console.error(
                        `❌ Failed to send expiry email for subscription ${subscription._id}`,
                        emailError,
                    );
                }
            } else {
                console.warn(`⚠️ Email not found for subscription ${subscription._id}`);
            }

            const adminNotification = await notifyAdminOfClientEvent({
                clientId,
                preference: "subscriptionNotification",
                type: "subscription",
                title: "Client Subscription Expired",
                message: `${client.businessName} subscription (${subscription.planId?.name || "plan"}) has expired.`,
                webRoute: "/admin/subscriptions",
                screen: "subscriptions",
                metadata: { subscriptionId: subscription._id.toString() },
            });
            if (!adminNotification.success) {
                console.error("Subscription expiry admin notification was not delivered", {
                    clientId,
                });
            }

            console.log(`✅ Subscription marked expired: ${subscription._id}`);
        } catch (error) {
            console.error(`❌ Failed to process subscription ${subscription._id}`, error);
            // Continue with next subscription
            continue;
        }
    }
};