import React, { useCallback, useEffect, useState } from "react";
import "../../App.css";
import Header from "../Header";
import EventsList from "../EventsList/EventsList";
import { CircularProgress, Fab, Typography, useTheme, Fade } from "@mui/material";
import { EventsService } from "../../services/EventsService";
import RegisterModal from "../RegisterModal/RegisterModal";
import plus from "../../static/plus.png";
import AddEventModal from "../AddEventModal/AddEventModal";
import { useTranslation } from "react-i18next";
import { EventData, EventType } from "../../global/types";
import EventWaitingListModal from "../EventWaitingListModal/EventWaitingListModal";
import { Box } from "@mui/system";
import { formatEvents } from "./helpers";

export enum ModalOptions {
  RegisterEvent,
  EventWaitingList,
}

const eventsService = new EventsService();

const Home = () => {
  const [eventsList, setEventsList] = useState<EventData[]>([]);
  const [isEventsLoading, setIsEventsLoading] = useState(true);
  const [currentEventData, setCurrentEventData] = useState({
    eventId: "",
    eventTitle: "",
  });
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showEventWaitingListModal, setShowEventWaitingListModal] =
    useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  
  // State for alternating loading text
  const [currentLoadingText, setCurrentLoadingText] = useState(0);
  const [showLoadingText, setShowLoadingText] = useState(true);

  const theme = useTheme();
  const { t } = useTranslation();

  // Loading text messages
  const loadingMessages = [
    t("loading-events"),
    t("up-to-one-minute"),
    t("hold-your-breath")
  ];

  // Effect for alternating loading text with fade
  useEffect(() => {
    if (!isEventsLoading) return;

    const interval = setInterval(() => {
      setShowLoadingText(false);
      
      setTimeout(() => {
        setCurrentLoadingText((prev) => (prev + 1) % loadingMessages.length);
        setShowLoadingText(true);
      }, 500); // Half second fade out duration
    }, 3000); // Change text every 3 seconds

    return () => clearInterval(interval);
  }, [isEventsLoading, loadingMessages.length]);

  // Reset loading text state when loading starts/stops
  useEffect(() => {
    if (isEventsLoading) {
      setCurrentLoadingText(0);
      setShowLoadingText(true);
    }
  }, [isEventsLoading]);

  const getAllEvents = useCallback(async () => {
    const events = await eventsService.getEvents();
    setEventsList(formatEvents(events));
    setIsEventsLoading(false);
  }, []);

  useEffect(() => {
    getAllEvents();
  }, [getAllEvents]);

  const eventActionHandler = useCallback(
    (eventId: string, eventTitle: string, modalOption: ModalOptions) => {
      setCurrentEventData({ eventId, eventTitle });
      switch (modalOption) {
        case ModalOptions.RegisterEvent:
          setShowRegisterModal(true);
          break;
        case ModalOptions.EventWaitingList:
          setShowEventWaitingListModal(true);
          break;
      }
    },
    []
  );

  const handleModalClose = useCallback(
    (modalOption: ModalOptions, reason?: any) => {
      if (reason && reason === "backdropClick") return;
      switch (modalOption) {
        case ModalOptions.RegisterEvent:
          setShowRegisterModal(false);
          break;
        case ModalOptions.EventWaitingList:
          setShowEventWaitingListModal(false);
          break;
      }
    },
    []
  );

  const handleAddEventSubmit = useCallback(
    (eventType: EventType, eventDate: string) => {
      return new Promise(async (resolve, reject) => {
        try {
          const event = await eventsService.createNewEvent(
            eventType,
            eventDate
          );
          getAllEvents();
          resolve(event._id);
        } catch (error) {
          reject(t("add-event.error"));
        }
      });
    },
    [getAllEvents, t]
  );

  const handleRegisterToEventSubmit = useCallback(
    (fullName: string, phoneNumber: string, eventId: string) => {
      return new Promise(async (resolve, reject) => {
        try {
          const waitingListNode = await eventsService.createNewWaitingListNode(
            fullName,
            phoneNumber,
            eventId
          );
          resolve(waitingListNode._id);
        } catch (error) {
          reject(t("register.error-registration"));
        }
      });
    },
    [t]
  );

  return (
    <div>
      <Header />
      <RegisterModal
        isOpen={showRegisterModal}
        handleClose={handleModalClose}
        eventData={currentEventData}
        handleOnSubmit={handleRegisterToEventSubmit}
      />
      <EventWaitingListModal
        isOpen={showEventWaitingListModal}
        handleClose={handleModalClose}
        eventData={currentEventData}
      />
      <AddEventModal
        isOpen={showAddEventModal}
        handleClose={() => setShowAddEventModal(false)}
        handleOnSubmit={handleAddEventSubmit}
      />
      <Box>
        <Fab
          onClick={() => setShowAddEventModal(true)}
          style={{
            position: "fixed",
            top: "40%",
            right: theme.spacing(2),
          }}
          color="primary"
          aria-label="add"
          disabled={isEventsLoading}
        >
          <img style={{ padding: 3 }} alt={"close"} src={plus} height={30} />
        </Fab>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {isEventsLoading ? (
                        <Box
              sx={{
                marginTop: 2,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <CircularProgress />
              <Box
                sx={{
                  marginTop: 2,
                  display: "flex",
                  justifyContent: "center",
                  textAlign: "center",
                  width: "100%",
                }}
              >
                <Fade in={showLoadingText} timeout={500}>
                  <Typography variant="h6" align="center">
                    {loadingMessages[currentLoadingText]}
                  </Typography>
                </Fade>
              </Box>
            </Box>
          ) : eventsList.length === 0 ? (
            <Box sx={{ padding: 5 }}>
              <Typography
                style={{ whiteSpace: "pre-line" }}
                textAlign={"center"}
                variant={"h5"}
                fontWeight={500}
              >
                {t("no-events-to-show")}
              </Typography>
            </Box>
          ) : (
            <EventsList
              events={eventsList}
              onRegisterEventClick={(eventId: string, eventTitle: string) =>
                eventActionHandler(
                  eventId,
                  eventTitle,
                  ModalOptions.RegisterEvent
                )
              }
              onShowWaitingListClick={(eventId: string, eventTitle: string) =>
                eventActionHandler(
                  eventId,
                  eventTitle,
                  ModalOptions.EventWaitingList
                )
              }
            />
          )}
        </Box>
      </Box>
    </div>
  );
};

export default Home;
