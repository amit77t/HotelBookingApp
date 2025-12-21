import User from "../models/user.js";
import { Webhook } from "svix";

const clerkWebhooks = async (req, res) => {
  try {
    //  Create a Svix webhook instance using Clerk secret
    const webhook = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

    //  Get headers required for verification
    const headers = {
      "svix-id": req.headers["svix-id"],
      "svix-timestamp": req.headers["svix-timestamp"],
      "svix-signature": req.headers["svix-signature"],
    };

    //  Verify webhook
    const payload = webhook.verify(
      JSON.stringify(req.body),
      headers
    );

    //  Extract data from webhook payload
    const { data, type } = req.body;

    

    // 🔄 Handle different webhook events
    switch (type) {
      case "user.created":{
           const userData = {
          _id: data.id,
         email: data.email_addresses[0].email_address,
         username: data.first_name + " " + data.last_name,
         image: data.image_url,
        };
        await User.create(userData);
        break;
      }
      case "user.updated":{
         const userData = {
         _id: data.id,
         email: data.email_addresses[0].email_address,
         username: data.first_name + " " + data.last_name,
        image: data.image_url,
         };
        await User.findByIdAndUpdate(data.id, userData);
        break;
      }
      case "user.deleted":{

        await User.findByIdAndDelete(data.id);
        break;
      }
      default:
        break;
    }

    // ✅ Success response
    res.json({
      success: true,
      message: "Webhook Received",
    });

  } catch (error) {
    console.error(error.message);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

export default clerkWebhooks;
