import Link from "next/link";
import SiteSideBar from "@/components/global/Sidebar";

import { getCurrentUserNotifications } from "@/lib/endpoints/account";
import {
  getBusinessCategories,
  getSelectableBusinessCategories,
} from "@/lib/endpoints/json/json";

import { getCurrentUserBusinesses } from "@/lib/endpoints/account";

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

import FreeCategories from "@/components/my-account/manage/notifications/FreeCategories";
import PaidIndependantCategories from "@/components/my-account/manage/notifications/PaidIndependantCategories";
import PaidBusinessCategories from "@/components/my-account/manage/notifications/PaidBusinessCategories";
import BuyButton from "@/components/global/BuyButton";
import DoubleUpOffer from "@/components/global/DoubleUpOffer";
import DoubleUpPopup from "@/components/global/DoubleUpPopup";
import PremiumListingUpsell from "@/components/global/PremiumListingUpsell";
import NotificationPrompt from "@/components/ui/NotificationPrompt";
import {
  IconMenu2,
  IconX,
  IconChevronDown,
  IconListDetails,
  IconPlus,
  IconUserCircle,
} from "@tabler/icons-react";
export default async function ManageNotifications() {
  const session = await getServerSession(authOptions);

  const [businessCats, userData, userBusiness] = await Promise.all([
    getBusinessCategories(),
    getCurrentUserNotifications(session.jwt),
    getCurrentUserBusinesses(session.jwt),
  ]);

  // Parent headings are hidden from the picker, the full list is kept so
  // headings the user already has still show up
  const selectableCats = await getSelectableBusinessCategories(businessCats);

  const hasBusiness = userBusiness.data?.length > 0;
  const hasPaidCategories = hasBusiness
    ? userData.data?.additional_business_categories?.length > 0
    : userData.data?.sign_up_to_notifications?.length > 0;

  return (
    <div className="page_wrapper">
      <DoubleUpPopup storageKey="double_up_popup_account" />
      <div className="container">
        <main className="main">
          {/* Headings only help if the person hears about new quotes, so ask
              here too. Independents have no business, so they never see the
              prompt on the My Businesses / Add a Business pages. */}
          <NotificationPrompt message="Get notified when a potential customer requests a new quote under your headings." />
          {userBusiness.data?.length === 0 ? (
            <>
              <div className="page_title">
                <h1>Manage my Independent section headings</h1>
              </div>
              {/* Free Headings  */}
              <FreeCategories
                cats={selectableCats}
                allCats={businessCats}
                userData={userData}
                token={session.jwt}
              />
              <div className="independant_headings section_title">
                <h2>Additional Independent Headings</h2>

                <BuyButton
                  title="$35 / Heading / Year"
                  subTitle="Buy extra Headings"
                />
              </div>

              <DoubleUpOffer />

              <div className="upsell_featured" style={{ paddingTop: "25px" }}>
                <h2>WANT TO BE MORE VISIBLE ON OUR PLATFORM</h2>
                <p>
                  Add your business for free and show more of who you are as a
                  business.
                </p>
                <Link
                  href="/add-a-business"
                  style={{ backgroundColor: "#168a11" }}
                >
                  <div className="icon">
                    <IconPlus />
                  </div>
                  ADD BUSINESS
                </Link>
              </div>

              {hasPaidCategories && (
                <div className="page_title premium_section_header">
                  <h1>Premium Notification Headings</h1>
                  <p className="premium_blurb">
                    You have unlocked premium notification headings! Select your
                    additional categories below to stay informed about the
                    sectors that matter most to you. These headings are part of
                    your paid subscription and allow you to expand your
                    notification reach.
                  </p>
                </div>
              )}

              <PaidIndependantCategories
                cats={selectableCats}
                allCats={businessCats}
                userData={userData}
                token={session.jwt}
              />
            </>
          ) : (
            <>
              <div className="independant_headings section_title">
                <h2>Additional Headings</h2>

                <BuyButton
                  title="$35 / Heading / Year"
                  subTitle="Buy extra Headings"
                />
              </div>

              <DoubleUpOffer />
              <PremiumListingUpsell />

              {hasPaidCategories && (
                <div className="page_title premium_section_header">
                  <h1>Premium Notification Headings</h1>
                  <p className="premium_blurb">
                    You have unlocked premium notification headings! Select your
                    additional categories below to stay informed about the
                    sectors that matter most to you. These headings are part of
                    your paid subscription and allow you to expand your
                    notification reach.
                  </p>
                </div>
              )}
              <PaidBusinessCategories
                cats={selectableCats}
                allCats={businessCats}
                userData={userData}
                token={session.jwt}
              />
            </>
          )}
        </main>
        <aside className="aside">
          <SiteSideBar />
        </aside>
      </div>
    </div>
  );
}
