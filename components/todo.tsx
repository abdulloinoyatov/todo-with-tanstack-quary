"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import { text } from "stream/consumers";

const API = "http://37.27.29.18:8001/api/to-dos";

const Todo = () => {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["todos"],
    queryFn: async () => {
      const res = await axios.get(API);
      return res.data.data;
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      axios.delete(`${API}?id=${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });
  const addMutation = useMutation({
    mutationFn: (formData: FormData) =>
      axios.post(API, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });
  const editMutation = useMutation({
    mutationFn: (data: any) =>
      axios.put(`${API}?id=${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });
  const checkMutation = useMutation({
    mutationFn: (id: number) =>
      axios.put(`http://37.27.29.18:8001/completed?id=${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });
  const [modal, setModal] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [id, setId] = useState<number | null>(null);

  if (isLoading) return <p>Loading...</p>;

  return (
    <div className="p-6 text-white">
      <form
        onSubmit={(e: any) => {
          e.preventDefault();
          const formData = new FormData();
          formData.append("Name", e.target.name.value);
          formData.append("Description", e.target.desc.value);
          for (let i = 0; i < e.target.images.files.length; i++) {
      formData.append("Images", e.target.images.files[i]);
    }
          addMutation.mutate(formData);
          e.target.reset();
        }}
        className="mb-6 flex gap-3"
      >
        <input name="name" placeholder="name" className="p-2 text-white rounded" />
        <input name="desc" placeholder="desc" className="p-2 text-white rounded" />
        <input name="images" type="file" className="p-2 text-white rounded" />
        <button className="bg-blue-500 px-4 rounded">Add</button>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {data?.map((e: any) => (
          <div key={e.id} className="bg-[#1f1f1f] p-4 rounded-xl">
            <div className="flex gap-2 overflow-x-auto">
              {e.images.map((img: any) => (
                <img
                  key={img.id}
                  src={`http://37.27.29.18:8001/images/${img.imageName}`}
                  className="w-[70px] h-[70px] rounded"
                />
              ))}
            </div>

            <h2 className={`text-xl mt-2 ${e.isCompleted ? "text-red-500" : "text-green-500"}`}>{e.name}</h2>
            <p className="text-gray-400">{e.description}</p>

            <div className="flex gap-2 mt-3">

              <button
                onClick={() => deleteMutation.mutate(e.id)}
                className="bg-red-500 px-3 py-1 rounded"
              >
                Delete
              </button>

              <button
                onClick={() => {
                  setModal(true);
                  setName(e.name);
                  setDesc(e.description);
                  setId(e.id);
                }}
                className="bg-yellow-500 px-3 py-1 rounded"
              >
                Edit
              </button>

              <input
                type="checkbox"
                checked={e.isCompleted}
                onChange={() => checkMutation.mutate(e.id)}
              />
            </div>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-xl text-black w-[300px]">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border p-2 w-full mb-3"
            />
            <input
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="border p-2 w-full mb-3"
            />

            <button
              onClick={() => {
                editMutation.mutate({ id, name, description: desc });
                setModal(false);
              }}
              className="bg-blue-500 text-white w-full py-2 rounded"
            >
              Save
            </button>

            <button
              onClick={() => setModal(false)}
              className="mt-2 w-full border py-2 rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Todo;