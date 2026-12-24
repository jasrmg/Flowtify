"use client";
import { useState, useEffect } from "react";
import { logAlertCreation, logAlertDeactivation } from "@/utils/systemLogger";
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { getDb } from "../lib/firebase";

export function useAlerts(activeOnly = true) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Build query based on whether we want active only or all alerts
    let alertsQuery;
    if (activeOnly) {
      alertsQuery = query(
        collection(getDb(), "alerts"),
        where("isActive", "==", true),
        orderBy("timestamp", "desc")
      );
    } else {
      alertsQuery = query(
        collection(getDb(), "alerts"),
        orderBy("timestamp", "desc")
      );
    }

    // Real-time listener
    const unsubscribe = onSnapshot(
      alertsQuery,
      (snapshot) => {
        const alertsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setAlerts(alertsData);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching alerts:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [activeOnly]);

  // Create new alert
  const createAlert = async (alertData, userId, userRole = "admin") => {
    try {
      const newAlert = {
        ...alertData,
        createdBy: userId,
        timestamp: serverTimestamp(),
        isActive: true,
      };

      const docRef = await addDoc(collection(getDb(), "alerts"), newAlert);

      // Log the action
      await logAlertCreation(docRef.id, alertData.title, userId, userRole);

      return { success: true, id: docRef.id };
    } catch (error) {
      console.error("Error creating alert:", error);
      return { success: false, error: error.message };
    }
  };

  // Deactivate alert
  const deactivateAlert = async (alertId, userId, userRole = "admin") => {
    try {
      // Get the alert data first for logging
      const alertToDeactivate = alerts.find((a) => a.id === alertId);
      const alertTitle = alertToDeactivate
        ? alertToDeactivate.title
        : "Unknown alert";

      const alertRef = doc(getDb(), "alerts", alertId);
      await updateDoc(alertRef, {
        isActive: false,
        deactivatedAt: Timestamp.now(),
        deactivatedBy: userId,
      });

      // Log the action
      await logAlertDeactivation(alertId, alertTitle, userId, userRole);

      return { success: true };
    } catch (error) {
      console.error("Error deactivating alert:", error);
      return { success: false, error: error.message };
    }
  };

  return {
    alerts,
    loading,
    createAlert,
    deactivateAlert,
  };
}
