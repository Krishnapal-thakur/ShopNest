const Razorpay = require('razorpay');
const crypto = require("crypto");
dotenv = require("dotenv").config();

const createdOrder = async(req, res)=>{
    try {
        const instance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

     const options = {
        amount:req.body.amount*100,   //amount in the smallest unit
       currency: "INR",
       receipt: crypto.randomBytes(10).toString("hex"),
    };
    const order = await instance.orders.create(options);
    console.log("RAZORPAY ORDER:", order);
    res.status(200).json(order);
    } catch (error) {
        console.error("Razorpay order error:", error);

        return res.status(500).json({
            message: "Order creation failed",
            error: error.message
        });
    }
};




const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    // Step 1: signature generate karo
    const generated_signature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    // Step 2: compare signatures
    if (generated_signature === razorpay_signature) {
      // payment success
      
      return res.status(200).json({
        message: "Payment verified successfully",
      });
    } else {
      // payment failed
      return res.status(400).json({
        message: "Payment verification failed",
      });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { createdOrder,verifyPayment };