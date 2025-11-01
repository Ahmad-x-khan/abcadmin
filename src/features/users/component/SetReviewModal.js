


import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useGetSingleUserQuery, useUpdateUserMutation } from "../usersSlice";
import { useForm } from "react-hook-form";
import InputNumber from "../../../components/Input/InputNumber";
import { showNotification } from "../../common/headerSlice";

const SetReviewModal = ({ closeModal }) => {
  const { extraObject } = useSelector((state) => state.modal);
  const id = extraObject?.id;
  const dispatch = useDispatch();

  const { control, handleSubmit, reset } = useForm();
  const [updateUser, { isLoading, isSuccess }] = useUpdateUserMutation();

  const { data, refetch } = useGetSingleUserQuery(id, { skip: !id });

  // ✅ PREFILL ALL EXISTING VALUES
  useEffect(() => {
    if (data) {
      const u = data?.data?.data;
      reset({
        reviewsAllowed: u?.reviewsAllowed || "",
        stuckreviews: u?.stuckreviews || "",
        stuckcommission: u?.stuckcommission || "",
        requiredDeposite: u?.requiredDeposite || "",
        trialbalance: u?.trialbalance || "",
        rewards: u?.rewards || "",
        totalBalance: u?.totalBalance || "",
        balance: u?.balance || "",
      });
    }
  }, [data, reset]);

  // ✅ ADMIN SUBMIT - ALL FIELDS UPDATE
  const onSubmit = async (form) => {
    const existingUser = data?.data?.data || {};

    const allowed = Number(form.reviewsAllowed) || 0;
    const stuck = Number(form.stuckreviews) || 0;
    const used = existingUser.reviewsUsed || 0;
    const commission = Number(form.stuckcommission) || 0;
    const deposit = Number(form.requiredDeposite) || 0;
    const trialbalance = Number(form.trialbalance) || 0;
    const rewards = Number(form.rewards) || 0;
    const totalBalance = Number(form.totalBalance) || 0;
    const balance = Number(form.balance) || 0;

    // ✅ CALCULATE PENDING REVIEWS
    const pending = Math.max(0, allowed - used);

    const payload = {
      reviewsAllowed: allowed,
      stuckreviews: stuck,
      stuckcommission: commission,
      requiredDeposite: deposit,
      reviewsUsed: used,
      pendingReviews: pending,
      trialbalance: trialbalance,
      rewards: rewards,
      totalBalance: totalBalance,
      balance: balance,
    };

    console.log("🔄 Admin updating user with all fields:", payload);

    try {
      // ✅ DATABASE UPDATE
      await updateUser({ id, data: payload });

      // ✅ LOCALSTORAGE UPDATE (USER SIDE KE LIYE)
      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
      if (currentUser._id === id) {
        const updatedUser = { 
          ...currentUser, 
          reviewsAllowed: allowed,
          stuckreviews: stuck,
          reviewsUsed: used,
          trialbalance: trialbalance,
          rewards: rewards
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        
        // ✅ STORAGE EVENT TRIGGER KARO
        window.dispatchEvent(new CustomEvent('customStorageChange'));
      }

      // ✅ SUCCESS NOTIFICATION
      dispatch(showNotification({ 
        message: `User limits updated successfully!`, 
        status: 1 
      }));
      
    } catch (error) {
      console.error("❌ Admin update failed:", error);
      alert("Failed to update user limits");
    }
  };

  // ✅ RESET USED REVIEWS ONLY
  const resetReviews = async () => {
    const existingUser = data?.data?.data || {};
    const allowed = existingUser.reviewsAllowed || 0;

    const payload = {
      reviewsUsed: 0,
      pendingReviews: allowed,
    };

    try {
      await updateUser({ id, data: payload });

      // ✅ LOCALSTORAGE UPDATE
      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
      if (currentUser._id === id) {
        const updatedUser = { 
          ...currentUser, 
          reviewsUsed: 0 
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        window.dispatchEvent(new CustomEvent('customStorageChange'));
      }

      dispatch(showNotification({ message: "Reviews reset successfully!", status: 1 }));
      
    } catch (error) {
      alert("Failed to reset reviews");
    }
  };

  // ✅ SUCCESS HANDLER
  useEffect(() => {
    if (isSuccess) {
      refetch();
      closeModal();
    }
  }, [isSuccess, closeModal, refetch]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold text-center mb-4">Set User Limits & Balances</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

        {/* ✅ REVIEW LIMITS SECTION */}
        <div className="bg-blue-50 p-3 rounded-lg">
          <h3 className="text-lg font-semibold text-blue-800 mb-3">Review Limits</h3>
          
          <InputNumber
            name="reviewsAllowed"
            labelTitle="Total Reviews Allowed"
            containerStyle="mt-2"
            control={control}
            rules={{ required: "Reviews Allowed is required" }}
          />

          <InputNumber
            name="stuckreviews"
            labelTitle="Stuck at Review Number"
            containerStyle="mt-2"
            control={control}
            placeholder="User will get stuck after this many reviews"
          />

          <InputNumber
            name="stuckcommission"
            labelTitle="Stuck Commission"
            containerStyle="mt-2"
            control={control}
          />
        </div>

        {/* ✅ BALANCE SECTION */}
        <div className="bg-green-50 p-3 rounded-lg">
          <h3 className="text-lg font-semibold text-green-800 mb-3">Balance Settings</h3>

          <InputNumber
            name="requiredDeposite"
            labelTitle="Required Deposit ($)"
            containerStyle="mt-2"
            control={control}
          />

          <InputNumber
            name="trialbalance"
            labelTitle="Trial Balance ($)"
            containerStyle="mt-2"
            control={control}
          />

          <InputNumber
            name="rewards"
            labelTitle="Rewards Balance ($)"
            containerStyle="mt-2"
            control={control}
          />

          <InputNumber
            name="totalBalance"
            labelTitle="Total Balance ($)"
            containerStyle="mt-2"
            control={control}
          />

          <InputNumber
            name="balance"
            labelTitle="Current Balance ($)"
            containerStyle="mt-2"
            control={control}
          />
        </div>

        {/* ✅ ACTION BUTTONS */}
        <div className="modal-action flex justify-end gap-2 mt-6">
          <button type="button" className="btn btn-sm btn-ghost" onClick={closeModal}>
            Cancel
          </button>

          <button
            type="button"
            onClick={resetReviews}
            className="btn btn-sm btn-warning px-5"
            disabled={isLoading}
          >
            Reset Used Reviews
          </button>

          <button type="submit" className="btn btn-sm btn-primary px-5" disabled={isLoading}>
            {isLoading ? "Saving..." : "Save All Settings"}
          </button>
        </div>
      </form>

      {/* ✅ CURRENT STATUS */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Current Status:</h4>
        {data && (
          <div className="text-xs text-gray-600 space-y-1">
            <p>Used Reviews: {data?.data?.data?.reviewsUsed || 0}</p>
            <p>Pending Reviews: {Math.max(0, (data?.data?.data?.reviewsAllowed || 0) - (data?.data?.data?.reviewsUsed || 0))}</p>
            <p>Stuck At: {data?.data?.data?.stuckreviews || "Not set"}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SetReviewModal;