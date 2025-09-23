import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import Transaction from "@models/TransactionSchema";
import Subscription from "@models/SubscriptionSchema";
import { Types } from "mongoose";

interface SubscriptionMap {
  [key: string]: {
    title: string;
    durations: any[];
    isFree: boolean;
  };
}

interface DoctorMap {
  [key: string]: {
    firstName: string;
    lastName: string;
    specialty?: string;
  };
}

export async function GET(req: Request) {
  try {
    await dbConnect();

    // 1. Get all subscriptions to create a lookup map
    const allSubscriptions = await Subscription.find().lean();
    const subscriptionMap: SubscriptionMap = {};
    allSubscriptions.forEach((sub: any) => {
      subscriptionMap[sub._id.toString()] = {
        title: sub.title,
        durations: sub.durations || [],
        isFree: sub.isFree || false,
      };
    });

    // 2. Get all transactions and doctor IDs for joining
    const allTransactions = await Transaction.find()
      .sort({ createdAt: -1 })
      .lean();

    const doctorIds = [...new Set(allTransactions.map((t: any) => t.doctorId))];

    // 3. Get doctor details for those who have transactions
    const doctors = await Doctor.find({ id: { $in: doctorIds } })
      .select("id firstName lastName specialty")
      .lean();

    const doctorMap: DoctorMap = {};
    doctors.forEach((doc: any) => {
      doctorMap[doc.id] = {
        firstName: doc.firstName,
        lastName: doc.lastName,
        specialty: doc.specialty,
      };
    });

    // 4. Calculate financial stats
    const revenueResult = await Transaction.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, totalRevenue: { $sum: "$amount" } } },
    ]);

    const totalRevenue =
      revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    const activeSubscriptions = await Doctor.countDocuments({
      subscriptionStatus: "active",
      subscriptionEndDate: { $gt: new Date() },
    });

    const totalTransactions = allTransactions.length;
    const completedTransactions = allTransactions.filter(
      (t: any) => t.status === "completed"
    ).length;

    // 5. Format recent transactions (last 5 completed)
    const completedTransactionsList = allTransactions.filter(
      (t: any) => t.status === "completed"
    );

    const recentTransactions = completedTransactionsList
      .slice(0, 5)
      .map((txn: any) => {
        const doctor = doctorMap[txn.doctorId];
        const subscriptionInfo = subscriptionMap[txn.planId];

        // Get the plan name with duration
        let planName = `Plan (${txn.durationMonths} Month${
          txn.durationMonths > 1 ? "s" : ""
        })`;
        if (subscriptionInfo) {
          if (subscriptionInfo.isFree) {
            // For Free plan, just show the title
            planName = `${subscriptionInfo.title} Plan`;
          } else {
            // For paid plans, find the matching duration
            const durationInfo = subscriptionInfo.durations.find(
              (d: any) => d.months === txn.durationMonths
            );

            if (durationInfo) {
              planName = `${subscriptionInfo.title} Plan (${durationInfo.label})`;
            } else {
              planName = `${subscriptionInfo.title} Plan (${
                txn.durationMonths
              } Month${txn.durationMonths > 1 ? "s" : ""})`;
            }
          }
        }

        const subscriptionStart = new Date(txn.paymentDate);
        const expiryDate = new Date(subscriptionStart);
        expiryDate.setMonth(expiryDate.getMonth() + txn.durationMonths);

        return {
          transactionId: txn._id?.toString(),
          doctorName: doctor
            ? `${doctor.firstName} ${doctor.lastName}`
            : "Unknown Doctor",
          specialty: doctor?.specialty || "N/A",
          plan: planName,
          amount: txn.amount,
          dateSubscribed: subscriptionStart.toISOString().split("T")[0],
          dateToExpire: expiryDate.toISOString().split("T")[0],
          status: txn.status,
        };
      });

    // 6. Format all transactionsss for table
    const formattedTransactions = allTransactions.map((txn: any) => {
      const doctor = doctorMap[txn.doctorId];
      const subscriptionInfo = subscriptionMap[txn.planId];

      // Get the plan name with duration
      let planName = `Plan (${txn.durationMonths} Month${
        txn.durationMonths > 1 ? "s" : ""
      })`;
      if (subscriptionInfo) {
        if (subscriptionInfo.isFree) {
          // For Free plan, just show the title
          planName = `${subscriptionInfo.title} Plan`;
        } else {
          // For paid plans, find the matching duration
          const durationInfo = subscriptionInfo.durations.find(
            (d: any) => d.months === txn.durationMonths
          );

          if (durationInfo) {
            planName = `${subscriptionInfo.title} Plan (${durationInfo.label})`;
          } else {
            planName = `${subscriptionInfo.title} Plan (${
              txn.durationMonths
            } Month${txn.durationMonths > 1 ? "s" : ""})`;
          }
        }
      }

      const subscriptionStart = new Date(txn.paymentDate);
      const expiryDate = new Date(subscriptionStart);
      expiryDate.setMonth(expiryDate.getMonth() + txn.durationMonths);

      return {
        transactionId: txn._id?.toString(),
        doctor: doctor
          ? `${doctor.firstName} ${doctor.lastName}`
          : "Unknown Doctor",
        plan: planName,
        dateSubscribed: subscriptionStart.toISOString().split("T")[0],
        dateToExpire: expiryDate.toISOString().split("T")[0],
        amount: txn.amount,
        status: txn.status,
        paymentId: txn.razorpayPaymentId,
      };
    });

    // 7. Get subscription plan options
    const subscriptionPlans = allSubscriptions.map((sub: any) => ({
      id: sub._id.toString(),
      title: sub.title,
      fee: sub.fee,
      descriptions: sub.descriptions,
    }));

    return NextResponse.json({
      stats: {
        totalRevenue,
        activeSubscriptions,
        totalTransactions,
        completedTransactions,
        failedTransactions: totalTransactions - completedTransactions,
      },
      recentTransactions,
      allTransactions: formattedTransactions,
      subscriptionPlans,
    });
  } catch (err) {
    console.error("Subscription API error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
