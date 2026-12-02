"use client";
import { useState } from "react";
import Select from "react-select";
import Link from "next/link";
import { updateCurrentUserNotifications } from "@/lib/endpoints/account";
import { findHeadingOption, getHeadingId } from "@/lib/utils/headingId";

export default function PaidIndependantCategories({
  cats = [],
  allCats,
  userData = {},
  token,
}) {
  const [orders, setOrders] = useState(
    userData.data?.sign_up_to_notifications || [],
  );
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(null); // Will store order ID on success
  const [isUpdating, setIsUpdating] = useState(null); // Will store order ID being updated

  if (!orders || orders.length === 0) {
    return (
      <div className="account_selector">
        <div className="section_title">
          {/* <h2>Additional Independent Headings</h2>
          <div className="no_paid">
            <Link href="/premium-services">
              Buy additional Independent Headings
            </Link>
          </div> */}
        </div>
      </div>
    );
  }

  const isExpired = (expiryStr) => {
    if (!expiryStr) return true;
    try {
      // Expected format: "DD/MM/YYYY h:mm am/pm"
      const [datePart] = expiryStr.split(" ");
      const [day, month, year] = datePart.split("/");
      // Set to end of day to be safe, or exact time if desired
      const expiryDate = new Date(year, month - 1, day, 23, 59, 59);
      return expiryDate < new Date();
    } catch (e) {
      console.error("Error parsing date:", expiryStr, e);
      return true;
    }
  };

  const handleUpdateOrder = async (orderId, newCategories) => {
    setSubmitError(null);
    setSubmitSuccess(null);
    setIsUpdating(orderId);

    try {
      // 1. Prepare the updated orders list
      const updatedOrders = orders.map((order) => {
        if (order.order_id === orderId) {
          return {
            ...order,
            paid_categories: newCategories.map((c) => c.value),
          };
        }
        // The whole list is saved in one go, so send the other orders back
        // with plain heading ids too, not the term objects WordPress gave us
        return {
          ...order,
          paid_categories: (Array.isArray(order.paid_categories)
            ? order.paid_categories
            : []
          )
            .map(getHeadingId)
            .filter(Boolean),
        };
      });

      // 2. Prepare payload (backend expects the whole sign_up_to_notifications array)
      const payload = {
        sign_up_to_notifications: updatedOrders,
      };

      // 3. Call API
      await updateCurrentUserNotifications(payload, token);

      // 4. Update local state
      setOrders(updatedOrders);
      setSubmitSuccess(orderId);

      // Clear success message after 3 seconds
      setTimeout(() => setSubmitSuccess(null), 3000);
    } catch (error) {
      console.error("❌ Notification update failed:", error);
      setSubmitError(
        `Order #${orderId} update failed: ` +
          (error.message || "Please try again."),
      );
    } finally {
      setIsUpdating(null);
    }
  };

  return (
    <div className="paid_categories_container">
      {orders.map((order) => {
        const expired = isExpired(order.expire_date);
        const limit = parseInt(order.number_of_categories) || 0;

        // Initial values for the select. Look up in the full list so a heading
        // the user already has (e.g. a parent heading) still shows as selected
        const initialValue = (
          Array.isArray(order.paid_categories) ? order.paid_categories : []
        )
          .map((cat) => findHeadingOption(allCats || cats, cat))
          .filter(Boolean);

        return (
          <OrderRow
            key={order.order_id}
            order={order}
            cats={cats}
            initialValue={initialValue}
            expired={expired}
            limit={limit}
            isUpdating={isUpdating === order.order_id}
            isSuccess={submitSuccess === order.order_id}
            onUpdate={(newCats) => handleUpdateOrder(order.order_id, newCats)}
          />
        );
      })}

      {submitError && (
        <div className="form_row error_box" style={{ marginTop: "20px" }}>
          <p>{submitError}</p>
        </div>
      )}
    </div>
  );
}

function OrderRow({
  order,
  cats,
  initialValue,
  expired,
  limit,
  isUpdating,
  isSuccess,
  onUpdate,
}) {
  const [selected, setSelected] = useState(initialValue);
  // Keep what was typed while picking, so the search doesn't have to be
  // typed again after every heading; it clears when the list closes
  const [searchText, setSearchText] = useState("");
  const handleSearchChange = (value, { action }) => {
    if (action === "input-change") setSearchText(value);
    else if (action === "menu-close" || action === "input-blur") {
      setSearchText("");
    }
  };

  return (
    <div className={`account_selector ${expired ? "expired" : ""}`}>
      <div className="section_title">
        <h2>Select headings for Order #{order.order_id}</h2>
        <p>
          {expired
            ? `This order expired on ${order.expire_date.split(" ")[0]}`
            : `You can select up to ${limit} headings. Expires on ${
                order.expire_date.split(" ")[0]
              }`}
        </p>
      </div>

      <div className="add_business_form_container">
        <div className="form_wrapper">
          <div className="form_row">
            <label>Paid Headings</label>
            <Select
              isMulti
              options={cats}
              value={selected}
              onChange={(val) => setSelected(val || [])}
              isOptionDisabled={() => selected.length >= limit}
              // Keep the list open so several headings can be picked in one
              // go; it closes only once the last allowed heading is chosen
              closeMenuOnSelect={selected.length + 1 >= limit}
              inputValue={searchText}
              onInputChange={handleSearchChange}
              placeholder="Search/Select Categories"
              classNamePrefix="react-select"
              isDisabled={expired || isUpdating}
            />
            {selected.length === limit && !expired && (
              <p className="info_msg">Maximum {limit} categories reached.</p>
            )}
          </div>

          <div className="form_row btn_group">
            <button
              type="button"
              className="primary"
              disabled={expired || isUpdating || isSuccess}
              onClick={() => onUpdate(selected)}
              style={isSuccess ? { background: "#2cb75f", color: "#fff" } : {}}
            >
              {isUpdating
                ? "Updating..."
                : isSuccess
                  ? "Saved!"
                  : "Update Headings"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
