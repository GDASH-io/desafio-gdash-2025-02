from .scheduler import Scheduler

def main():
    scheduler = Scheduler()
    scheduler.start_scheduler(1)

if __name__ == "__main__":
    main()