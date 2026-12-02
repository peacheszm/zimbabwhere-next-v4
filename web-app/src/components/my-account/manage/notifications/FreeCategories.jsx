"use client";
import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import Link from "next/link";
import Select from "react-select";
import { updateCurrentUserNotifications } from "@/lib/endpoints/account";
import { decodeHtml } from "@/lib/utils/decodeHtml";
import { findHeadingOption } from "@/lib/utils/headingId";

const decodeCat = (cat) => ({ ...cat, label: decodeHtml(cat.label) });

export default function FreeCategories({
  cats = [],
  allCats,
  userData = {},
  token,
}) {
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  // What is typed in the picker. react-select wipes it every time an option
  // is picked, which sent the list back to "everything" and made people type
  // their search again for each heading. Keep it until the list closes.
  const [searchText, setSearchText] = useState("");
  const handleSearchChange = (value, { action }) => {
    if (action === "input-change") setSearchText(value);
    else if (action === "menu-close" || action === "input-blur") {
      setSearchText("");
    }
  };

  // cats = headings that can be picked, allCats = every heading, so a heading
  // the user already has (e.g. a parent heading) still shows as selected
  const lookupCats = allCats || cats;

  // Initialize selected categories from userData
  const initialCategories = (userData.data?.users_free_categories || [])
    // The API sends { id, name, slug }, other fields send term_id or a bare id
    .map((cat) => findHeadingOption(lookupCats, cat))
    .filter(Boolean)
    .map(decodeCat);

  const {
    control,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      free_categories: initialCategories,
    },
  });

  const selectedCategories = watch("free_categories") || [];

  const onSubmit = async (formData) => {
    setSubmitError(null);
    setSubmitSuccess(false);
    try {
      const payload = {
        users_free_categories: formData.free_categories.map((cat) => cat.value),
      };

      await updateCurrentUserNotifications(payload, token);
      setSubmitSuccess(true);
    } catch (error) {
      console.error("❌ Notification update failed:", error);
      setSubmitError(
        error.message || "Failed to update categories. Please try again.",
      );
    }
  };

  return (
    <div className="free_categories_container">
      <div className="account_selector">
        <div className="section_title">
          <h2>Free Headings</h2>
          <p>
            You have access to free business headings. Select up to 3 headings
            to receive notifications for Quotes.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="add_business_form_container"
        >
          <div className="form_wrapper">
            <div className="form_row">
              <label>Select Headings</label>
              <p className="field_desc">
                Choose up to 3 headings you want to be notified about...
              </p>
              <Controller
                name="free_categories"
                control={control}
                rules={{
                  validate: (val) =>
                    val.length <= 3 || "Maximum 3 headings allowed",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    isMulti
                    options={cats.map(decodeCat)}
                    isOptionDisabled={() => selectedCategories.length >= 3}
                    // Keep the list open so several headings can be picked in
                    // one go; it closes only once the third one is chosen
                    closeMenuOnSelect={selectedCategories.length + 1 >= 3}
                    inputValue={searchText}
                    onInputChange={handleSearchChange}
                    placeholder="Search/Select Categories"
                    classNamePrefix="react-select"
                  />
                )}
              />
              {selectedCategories.length === 3 && (
                <>
                  <p className="info_msg category_cta_message">
                    Maximum 3 headings reached. Three headings not enough?
                    Upgrade options available after submission.
                    <br /> Can't find the heading you're looking for?{" "}
                    <Link href="/request-headings">Request one here.</Link>
                  </p>
                </>
              )}
            </div>

            {submitError && (
              <div className="form_row error_box">
                <p>{submitError}</p>
              </div>
            )}

            {submitSuccess && (
              <div className="form_row success_box">
                <p>Headings updated successfully!</p>
              </div>
            )}

            <div className="form_row btn_group">
              <button type="submit" className="primary" disabled={isSubmitting}>
                {isSubmitting ? "Updating..." : "Update Headings"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
