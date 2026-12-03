"use client";
import { useMemo, useState } from "react";
import Select from "react-select";
import { decodeHtml } from "@/lib/utils/decodeHtml";

const decodeOption = (option) =>
  option ? { ...option, label: decodeHtml(option.label) } : option;

/**
 * The one heading picker used everywhere headings are chosen: the quote form
 * and the account headings pages (free, paid independent, paid business).
 * Before this each page set react-select up on its own and they drifted apart,
 * so picking headings in the account felt different from the quote form.
 *
 * - The list stays open after each pick, so several headings can be chosen in
 *   one go. With a `limit` it closes once the last allowed heading is picked.
 * - What was typed stays after a pick, so a search like "vehicle" doesn't have
 *   to be typed again for the next match. It clears when the list closes.
 * - The field keeps focus after a pick. react-select's default on phones and
 *   touch screens is to blur after every tap, which closed the list and wiped
 *   the search each time; the quote form already turned that off.
 *
 * `limit` is optional: a number caps how many can be chosen, leaving it out
 * means no cap. Any other react-select prop (inputId, isDisabled,
 * menuPlacement, placeholder...) is passed through.
 */
export default function HeadingPicker({
  options = [],
  value,
  onChange,
  limit,
  ...selectProps
}) {
  const [searchText, setSearchText] = useState("");

  const decodedOptions = useMemo(() => options.map(decodeOption), [options]);
  const selected = useMemo(
    () => (Array.isArray(value) ? value.map(decodeOption) : []),
    [value],
  );

  const hasLimit = typeof limit === "number";
  const isFull = hasLimit && selected.length >= limit;

  return (
    <Select
      classNamePrefix="react-select"
      placeholder="Search/Select Headings"
      {...selectProps}
      isMulti
      options={decodedOptions}
      value={selected}
      onChange={(val, meta) => onChange?.(val || [], meta)}
      isOptionDisabled={() => isFull}
      closeMenuOnSelect={hasLimit && selected.length + 1 >= limit}
      blurInputOnSelect={false}
      inputValue={searchText}
      onInputChange={(text, { action }) => {
        // react-select empties the text after every pick ("set-value");
        // ignore that so the search survives. Closing the list or leaving
        // the field still clears it.
        if (action !== "set-value") setSearchText(text);
      }}
    />
  );
}
