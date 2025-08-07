import * as React from "react";
import { Formik } from "formik";
import dayjs from "dayjs";
import "dayjs/locale/he"; // Import Hebrew locale
import "dayjs/locale/en"; // Import English locale
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import { useTranslation } from "react-i18next";
import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
  useTheme,
} from "@mui/material";
import styles from "./AddEventModal.module.css";
import { ModalOptions } from "../Home/Home";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useState, useMemo } from "react";
import { EventType } from "../../global/types";

type AddEventModalProps = {
  isOpen: boolean;
  handleClose: (reason?: any) => void;
  handleOnSubmit: (eventType: EventType, eventDate: string) => Promise<any>;
};

export default function AddEventModal({
  isOpen,
  handleClose,
  handleOnSubmit,
}: AddEventModalProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();

  const [errorCreatingNewEvent, setErrorCreatingNewEvent] = useState("");

  // Set dayjs locale based on current language
  useMemo(() => {
    const locale = i18n.language === 'he' ? 'he' : 'en';
    dayjs.locale(locale);
  }, [i18n.language]);

  // Create localization texts for DatePicker using i18n translations
  const localeTexts = useMemo(() => {
    return {
      cancelButtonLabel: t('datepicker.cancel'),
      okButtonLabel: t('datepicker.ok'),
      clearButtonLabel: t('datepicker.clear'),
      todayButtonLabel: t('datepicker.today'),
    };
  }, [t]);

  const onClose = (event: any, reason: any) => {
    setErrorCreatingNewEvent("");
    handleClose(reason);
  };

  return (
    <div>
      <Dialog open={isOpen} onClose={onClose}>
        <DialogTitle>{t("add-event.title")}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            <Typography color={theme.palette.error.main}>
              {errorCreatingNewEvent}
            </Typography>
          </DialogContentText>

          <DialogContentText>{t("add-event.description")}</DialogContentText>

          <Formik
            initialValues={{
              eventType: "" as string | EventType,
              eventDate: Date.now(),
            }}
            validate={(values) => {
              const errors: any = {};
              if (values.eventType === "") {
                errors.eventType = t("register.required");
              }

              if (!values.eventDate) {
                errors.eventDate = t("register.required");
              } else {
                const formattedDate = dayjs(values.eventDate).format(
                  "DD/MM/YYYY"
                );
                if (formattedDate === "Invalid Date") {
                  errors.eventDate = t("register.required");
                }
              }

              return errors;
            }}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                const dateToSend = dayjs(values.eventDate)
                  .set("hour", 14)
                  .set("minute", 0)
                  .set("second", 0);
                await handleOnSubmit(
                  values.eventType as EventType,
                  dateToSend.format()
                );
                setSubmitting(false);
                handleClose(ModalOptions.RegisterEvent);
              } catch (e: any) {
                setErrorCreatingNewEvent(e);
              }
            }}
          >
            {({
              values,
              errors,
              touched,
              handleChange,
              handleBlur,
              handleSubmit,
              isSubmitting,
              isValid,
              dirty,
              setFieldValue,
              /* and other goodies */
            }) => (
              <form onSubmit={handleSubmit}>
                <div className={styles.inputContainer}>
                  <FormControl fullWidth>
                    <InputLabel>
                      {t("add-event.event-type.placeholder")}
                    </InputLabel>
                    <Select
                      autoFocus
                      labelId="eventType"
                      id="eventType"
                      name="eventType"
                      value={values.eventType}
                      label="eventType"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.eventType && !!errors?.eventType}
                    >
                      <MenuItem value={EventType.Depth}>
                        {t("add-event.event-type.depth")}
                      </MenuItem>
                      <MenuItem value={EventType.Pool}>
                        {t("add-event.event-type.pool")}
                      </MenuItem>
                    </Select>
                  </FormControl>
                </div>
                <div className={styles.inputContainer}>
                  <FormControl fullWidth>
                    <LocalizationProvider 
                      dateAdapter={AdapterDayjs}
                      localeText={localeTexts}
                    >
                      <DatePicker
                        showToolbar
                        label={t("add-event.date-field")}
                        disableOpenPicker
                        disablePast
                        inputFormat="DD/MM/YYYY"
                        value={values.eventDate}
                        onChange={(value) =>
                          setFieldValue("eventDate", value, true)
                        }
                        renderInput={(params) => <TextField {...params} />}
                      />
                    </LocalizationProvider>
                  </FormControl>
                </div>

                <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                  <Button
                    onClick={() => handleClose(ModalOptions.RegisterEvent)}
                  >
                    {t("register.cancel")}
                  </Button>
                  <Button
                    variant="contained"
                    disabled={isSubmitting || !isValid || !dirty}
                    type="submit"
                    color="success"
                  >
                    {t("add-event.create")}
                  </Button>
                </Box>
              </form>
            )}
          </Formik>
        </DialogContent>
      </Dialog>
    </div>
  );
}
