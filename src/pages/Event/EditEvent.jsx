import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import AddEvent from "./AddEvent";

import {
    getEventById,
    updateEvent
} from "../../services/eventService";

const EditEvent = () => {

    const { id } = useParams();

    const [event, setEvent] = useState(null);

    const [loading, setLoading] = useState(true);

    useEffect(() => {

        loadEvent();

    }, []);

    const loadEvent = async () => {

        try {

            setLoading(true);

            const data = await getEventById(id);

            setEvent(data);

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);

        }

    };

    const handleUpdate = async (updatedEvent) => {

        await updateEvent(id, updatedEvent);

    };

    if (loading) {

        return <div>Loading...</div>;

    }

    if (!event) {

        return <div>Event not found.</div>;

    }

    return (

        <AddEvent
            editMode={true}
            event={event}
            onSave={handleUpdate}
        />

    );

};

export default EditEvent;